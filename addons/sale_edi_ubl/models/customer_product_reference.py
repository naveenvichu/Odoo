# Part of Odoo. See LICENSE file for full copyright and licensing details.

from odoo import api, fields, models


class CustomerProductReference(models.Model):
    _name = 'customer.product.reference'
    _description = "Customer Product Reference"

    product_id = fields.Many2one(
        comodel_name='product.product',
        index=True,
        required=True,
        ondelete='cascade',
    )
    partner_id = fields.Many2one(
        comodel_name='res.partner',
        required=True,
        ondelete='cascade',
    )
    customer_product_reference = fields.Char(required=True)

    _product_partner_unique = models.Constraint(
        'unique (product_id, partner_id)',
        'The customer reference with the same product and partner already exists!',
    )

    @api.model
    def _find_matching_ref(self, partner, product_ref):
        """Find the customer product reference linked to the given customer and product reference.

        :param res.partner partner: The customer to look up.
        :param str product_ref: The product reference to look up.
        :return: The corresponding customer product reference.
        :rtype: customer.product.reference
        """
        return self.search([
            ('partner_id', '=', partner.id),
            ('customer_product_reference', '=', product_ref),
        ], limit=1)
