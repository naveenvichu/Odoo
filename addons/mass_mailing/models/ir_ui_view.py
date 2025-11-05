from odoo import api, models
from odoo.fields import Domain


class IrUiView(models.Model):
    _name = 'ir.ui.view'
    _inherit = ["ir.ui.view"]

    @api.model
    def save_mailing_snippet(self, name, arch, template_key, snippet_key, thumbnail_url):
        used_names = self.search(Domain('name', '=like', '%s%%' % name)).mapped('name')
        name = self._find_available_name(name, used_names)

        return super().save_snippet(name, arch, template_key, snippet_key, thumbnail_url)
