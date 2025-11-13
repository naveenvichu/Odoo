# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

import io
import qrcode

from werkzeug import urls
from werkzeug.exceptions import NotFound

from odoo import http
from odoo.http import request


class LinkTracker(http.Controller):

    @http.route('/r/<string:code>', type='http', auth='public', website=True)
    def full_url_redirect(self, code, **post):
        if not request.env['ir.http'].is_a_bot():
            request.env['link.tracker.click'].sudo().add_click(
                code,
                ip=request.httprequest.remote_addr,
                country_code=request.geoip.country_code,
            )
        redirect_url = request.env['link.tracker'].get_url_from_code(code)
        if not redirect_url:
            raise NotFound()
        return request.redirect(redirect_url, code=301, local=False)

    @http.route("/link_tracker/qrcode/<int:tracker_id>", auth="user")
    def generate_and_download_qrcode(self, tracker_id):
        tracker = request.env["link.tracker"].browse(tracker_id)
        if not tracker.exists():
            raise NotFound()

        data = io.BytesIO()
        short_url_quoted = urls.url_quote(tracker.short_url)
        qrcode.make(short_url_quoted).save(data, optimize=True, format="PNG")

        return request.make_response(
            data.getvalue(),
            [("Content-Type", "image/png"),
             ("Content-Disposition", f"attachment; filename=qrcode_{tracker.id}.png")]
        )
