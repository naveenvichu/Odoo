# Part of Odoo. See LICENSE file for full copyright and licensing details.
{
    "name": """Vietnam - E-invoicing""",
    'icon': '/account/static/description/l10n.png',
    "version": "1.0",
    'countries': ['vn'],
    "category": "Accounting/Localizations/EDI",
    'website': 'https://www.odoo.com/documentation/master/applications/finance/fiscal_localizations/vietnam.html',
    "depends": [
        "l10n_vn",
    ],
    "summary": "E-invoicing using SInvoice by Viettel",
    "description": """
Vietnam - E-invoicing
=====================
Using SInvoice by Viettel
    """,
    "data": [
        'security/ir.model.access.csv',
        "views/account_move_views.xml",
        "views/res_config_settings_views.xml",
        "views/res_partner_views.xml",
        "views/sinvoice_views.xml",
        "wizard/account_move_reversal_view.xml",
        "wizard/l10n_vn_edi_cancellation_request_views.xml",
    ],
    "installable": True,
<<<<<<< 820d4fad262d789fdaf5a8e237673e8ea4924808
    "author": "Odoo S.A.",
||||||| 30a23c7c28f4fd4d51d4a12dd1470a6c5503c6c2
=======
    "uninstall_hook": "uninstall_hook",
>>>>>>> 6afdc894af81ae73ce75085eed86c503f308a6a1
    "license": "LGPL-3",
}
