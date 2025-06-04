from odoo import models
from odoo.http import request


class PortalOpportunityCard(models.Model):
    _inherit = 'portal.entry'

    def can_show_in_portal(self):
        self.ensure_one()
        visible = super().can_show_in_portal()
        if self.name == "Opportunities":
            return bool(request.env.user.partner_id.grade_id or request.env.user.commercial_partner_id.grade_id)
        return visible
