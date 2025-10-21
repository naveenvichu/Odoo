from odoo import models


class AccountMove(models.Model):
    _inherit = 'account.move'

    def _get_mail_template(self):
        if all(move.move_type == 'in_invoice' and move.journal_id.is_self_billing for move in self):
            return self.env.ref('account_peppol_self_billing.email_template_edi_self_billing_invoice')
        elif all(move.move_type == 'in_refund' and move.journal_id.is_self_billing for move in self):
            return self.env.ref('account_peppol_self_billing.email_template_edi_self_billing_credit_note')
        return super()._get_mail_template()

    def _is_exportable_as_self_invoice(self):
        return super()._is_exportable_as_self_invoice() and self.journal_id.is_self_billing

    def _compute_display_send_button(self):
        # EXTENDS 'account'
        super()._compute_display_send_button()
        for move in self:
            if move.company_id.peppol_activate_self_billing_sending and move._is_exportable_as_self_invoice():
                move.display_send_button = True
