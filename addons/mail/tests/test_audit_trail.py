from freezegun import freeze_time

from odoo.addons.mail.tests.common import MailCommon
from odoo.tests import tagged


@tagged('post_install', '-at_install')
class TestAuditTrail(MailCommon):
    def get_trail(self, record):
        """Fetch mail.message records related to the given record."""
        self.env.cr.precommit.run()
        return self.env["mail.message"].search([
            ("model", "=", record._name),
            ("res_id", "=", record.id),
        ])

    def assertTrail(self, trail, expected):
        """Ensure that the audit trail content matches the expected logs."""
        self.assertEqual(len(trail), len(expected))
        for message, expected_needle in zip(trail[::-1], expected):
            self.assertIn(expected_needle, message.audit_log_preview)

    @freeze_time('2024-11-12')
    def test_res_partner_audit_log_content(self):
        """Test that Partner audit trail records correctly reflect changes."""
        partner = self.env['res.partner'].create({
            'name': 'John Doe',
        })

        messages = ["Contact created"]
        self.assertTrail(self.get_trail(partner), messages)

        # Update name and phone
        partner.write({
            "name": "John D.",
            "phone": "987654321",
        })
        messages.append('None ⇨ 987654321 (Phone)\nJohn Doe ⇨ John D. (Name)')
        self.assertTrail(self.get_trail(partner), messages)
