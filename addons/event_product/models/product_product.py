from odoo import api, fields, models
from odoo.addons.product.models.product_template import PRICE_CONTEXT_KEYS


class ProductProduct(models.Model):
    _inherit = 'product.product'

    event_ticket_ids = fields.One2many('event.event.ticket', 'product_id', string='Event Tickets')

    @api.depends_context(*PRICE_CONTEXT_KEYS)
    @api.depends('lst_price')
    def _compute_price_reduce(self):
        for linked_product in self:
            contextual_discount = linked_product.product_id._get_contextual_discount()
            linked_product.price_reduce = (1.0 - contextual_discount) * linked_product.lst_price
