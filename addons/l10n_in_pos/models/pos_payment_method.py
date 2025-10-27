# Part of Odoo. See LICENSE file for full copyright and licensing details.

import base64

from odoo import api, fields, models, _
from odoo.exceptions import UserError
from odoo.tools.image import image_data_uri


class PosPaymentMethod(models.Model):
    _inherit = 'pos.payment.method'

    upi_id = fields.Char(string='UPI ID', help="UPI ID to be used for UPI QR payments.")

    @api.model
    def _load_pos_data_fields(self, config):
        fields = super()._load_pos_data_fields(config)
        if self.env.company.country_id.code == 'IN':
            fields += ['upi_id']
        return fields

    def get_qr_code(self, amount, free_communication, structured_communication, currency, debtor_partner):
        self.ensure_one()
        if self.payment_method_type == 'qr_code' and self.qr_code_method == 'upi':
            if not self.upi_id:
                raise UserError(_("Please set a UPI ID for the payment method '%s'.", self.name))
            payment_url = f"upi://pay?pa={self.upi_id}&am={amount}&cu={self.journal_id.currency_id.name or self.env.company.currency_id.name}"
            barcode = self.env['ir.actions.report'].barcode(barcode_type='QR', value=payment_url, width=120, height=120, quiet=False)
            return image_data_uri(base64.b64encode(barcode))
        return super().get_qr_code(amount, free_communication, structured_communication, currency, debtor_partner)
