from odoo import api, models


class IrConfigParameter(models.Model):
    _inherit = 'ir.config_parameter'

    @api.model_create_multi
    def create(self, vals_list):
        # In case we create a system parameter setting the peppol edi mode to test or prod
        # we delete the existing proxy users (and the peppol state on the company).
        # This way there is no issue in case the user forgets to deregister before changing the system parameter.
        for vals in vals_list:
            if vals.get('key') == 'account_edi_proxy_client.demo' and vals.get('value') in ['test', 'prod']:
                companies = self.env['res.company'].with_context(active_test=False).search([])
                companies.account_peppol_proxy_state = 'not_registered'
                companies.sudo().account_edi_proxy_client_ids.filtered(
                    lambda u: u.edi_format_id.code == 'peppol'
                ).unlink()
        return super().create(vals_list)

    def write(self, vals):
        # In case we create a system parameter setting the peppol edi mode to test or prod
        # we delete the existing proxy users (and the peppol state on the company).
        # This way there is no issue in case the user forgets to deregister before changing the system parameter.
        for parameter in self:
            in_demo = parameter.key == 'account_edi_proxy_client.demo' and parameter.value not in ['test', 'prod']
            if in_demo and 'value' in vals and vals['value'] in ['test', 'prod']:
                companies = self.env['res.company'].with_context(active_test=False).search([])
                companies.account_peppol_proxy_state = 'not_registered'
                companies.sudo().account_edi_proxy_client_ids.filtered(
                    lambda u: u.edi_format_id.code == 'peppol'
                ).unlink()
        return super().write(vals)
