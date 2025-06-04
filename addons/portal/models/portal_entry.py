from odoo import api, fields, models


class PortalEntry(models.Model):
    _name = 'portal.entry'
    _description = 'Portal Entry'

    name = fields.Char(string='Title of Section')
    url = fields.Char(string='Target URL')
    description = fields.Text(string='Description of Section')
    image = fields.Binary(string='Image Section')
    placeholder_count = fields.Char(string="Placeholder Count")
    bg_color = fields.Char(string="Background Color")
    is_alert = fields.Boolean(string="Is Alert", default=False)
    is_client_category = fields.Boolean(string="Is Client Category", default=False)
    is_service_category = fields.Boolean(string="Is Service Category", default=False)
    is_vendor_category = fields.Boolean(string="Is Vendor Category", default=False)
    show_in_portal = fields.Boolean("Show in Portal", default=True)
    config_card = fields.Char("Config Card", default=False)
    show_pay_overdue_invoices_button = fields.Boolean(compute="_compute_button_Show", default=False)

    @api.model
    def show_record_in_portal(self, xml_id):
        rec = self.env.ref(xml_id, raise_if_not_found=False)
        if not rec:
            return {"success": False, "error": "xml_id_not_found", "xml_id": xml_id}

        rec.show_in_portal = not rec.show_in_portal
        return {"success": True, "visible": rec.show_in_portal, "xml_id": xml_id}

    @api.model
    def get_record_visibility(self, xml_id):
        rec = self.env.ref(xml_id, raise_if_not_found=False)
        if not rec:
            return {"success": False, "visible": False, "xml_id": xml_id}
        return {"success": True, "visible": bool(rec.show_in_portal), "xml_id": xml_id}

    def can_show_in_portal(self):

        return False

    @api.depends('placeholder_count')
    def _compute_button_Show(self):
        for entry in self:
            if entry.placeholder_count == 'overdue_invoice_count':
                entry.show_pay_overdue_invoices_button = True
            else:
                entry.show_pay_overdue_invoices_button = False
