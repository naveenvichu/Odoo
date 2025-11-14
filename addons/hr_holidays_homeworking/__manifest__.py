{
    'name': 'Holidays - Homeworking',
    'category': 'Human Resources',
    'summary': 'Handles the correct functioning of the employee presence icon.',
    'depends': [
        'hr_holidays',
        'hr_homeworking',
    ],
    'assets': {
        'web.assets_backend': [
            'hr_holidays_homeworking/static/src/**/*',
        ],
        'web.assets_unit_tests': [
            'hr_holidays_homeworking/static/tests/**/*',
        ],
    },
    'author': 'Odoo S.A.',
    'license': 'OEEL-1',
    'auto_install': True,
}
