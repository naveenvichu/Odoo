{
    'name': 'Türkiye - Nilvera',
    'version': '1.0',
    'category': 'Accounting/Accounting',
    'description': """
Base module containing core functionalities required by other Nilvera modules.
    """,
    'depends': ['l10n_tr'],
    'data': [
        'security/ir.model.access.csv',
        'views/res_config_settings_views.xml',
        'views/res_partner_views.xml',
        'data/uom_data.xml',
    ],
    'post_init_hook': '_l10n_tr_nilvera_post_init',
<<<<<<< 820d4fad262d789fdaf5a8e237673e8ea4924808
    'author': 'Odoo S.A.',
||||||| 30a23c7c28f4fd4d51d4a12dd1470a6c5503c6c2
=======
    'uninstall_hook': 'uninstall_hook',
>>>>>>> 6afdc894af81ae73ce75085eed86c503f308a6a1
    'license': 'LGPL-3',
}
