from odoo import api, fields, models


class PortalEntry(models.Model):
    _name = 'portal.entry'
    _description = 'Portal Entry'

    name = fields.Char(string='Title of Section')
    url = fields.Char(string='Target URL')
    description = fields.Text(string='Description of Section')
    image = fields.Binary(string='Image Section')
    placeholder_count = fields.Char(string="Placeholder Count")

    category = fields.Char(string="Category")
    show_in_portal = fields.Boolean("Show in Portal", default=True)
    config_card = fields.Char("Config Card", default=False)

    # Override me to add custom logic
    def can_show_in_portal(self):
        return self.config_card

