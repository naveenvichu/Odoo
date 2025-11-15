# Part of Odoo. See LICENSE file for full copyright and licensing details.
{
    'name': 'Malaysia - UBL PINT',
    'countries': ['my'],
    'version': '1.0',
    'category': 'Accounting/Localizations/EDI',
    'icon': '/account/static/description/l10n.png',
    'description': """
    The UBL PINT e-invoicing format for Malaysia is based on the Peppol International (PINT) model for Billing.
    """,
    'depends': ['account_edi_ubl_cii'],
    'data': [
        'views/report_invoice.xml',
        'views/res_company_view.xml',
        'views/res_partner_view.xml',
    ],
    'installable': True,
<<<<<<< 820d4fad262d789fdaf5a8e237673e8ea4924808
    'author': 'Odoo S.A.',
||||||| 30a23c7c28f4fd4d51d4a12dd1470a6c5503c6c2
=======
    'uninstall_hook': 'uninstall_hook',
>>>>>>> 6afdc894af81ae73ce75085eed86c503f308a6a1
    'license': 'LGPL-3'
}
