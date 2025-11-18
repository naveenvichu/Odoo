from odoo import models, fields


class AccountJournal(models.Model):
    _inherit = 'account.journal'

    is_self_billing = fields.Boolean(
        string='Self Billing',
        help="This journal is for self-billing invoices. "
             "Invoices will be created using a different sequence per partner.",
    )
