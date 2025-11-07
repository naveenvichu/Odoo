from odoo.tests import tagged
from odoo.tests.common import HttpCase
from odoo import fields


@tagged('-at_install', 'post_install')
class TestSurveyLinkExpire(HttpCase):
    """
    Links to surveys should expire, and not be accessible anymore in some
    specific cases.
    This suite tests all the cases where surveys should be marked as "cancelled"
    automatically.
    """

    @classmethod
    def setUpClass(cls) -> None:
        super().setUpClass()
        certification = cls.env['survey.survey'].create(
            {
                'title': 'Certification',
                'survey_type': 'recruitment',
                'access_mode': 'token',
                'certification_mail_template_id': cls.env.ref(
                    'hr_recruitment_survey.mail_template_applicant_interview_invite'
                ).id,
            }
        )
        cls.env['survey.question'].create(
            {
                'title': 'Test Free Text',
                'survey_id': certification.id,
                'sequence': 2,
                'question_type': 'text_box',
            }
        )
        stage_new, cls.stage_hired = cls.env['hr.recruitment.stage'].create(
            [
                {
                    'name': 'New',
                    'sequence': 0,
                    'hired_stage': False,
                },
                {
                    'name': 'Hired',
                    'sequence': 1,
                    'hired_stage': True,
                },
            ]
        )
        job = cls.env['hr.job'].create(
            {
                'name': 'Test Job',
                'no_of_recruitment': 1,
                'survey_id': certification.id,
            }
        )
        cls.test_applicant = cls.env['hr.applicant'].create(
            {
                'partner_name': 'Test Applicant',
                'email_from': 'test@applicant.com',
                'job_id': job.id,
                'stage_id': stage_new.id,
            }
        )

    def _send_new_survey_and_get_url(self) -> str:
        send_survey_action = self.test_applicant.action_send_survey()
        context = send_survey_action['context']
        wizard = self.env['survey.invite'].with_context(context).create({})
        wizard.action_invite()

        user_input = self.env['survey.user_input'].search(
            [
                ('partner_id', '=', self.test_applicant.partner_id.id),
                ('deadline', '>', fields.Datetime.now()),
            ],
            order='id desc',
            limit=1,
        )
        return user_input.get_start_url()

    def _is_survey_closed(self, survey_url: str) -> bool:
        survey_closed_text = (
            "This survey is now closed. Thank you for your interest!"
        )
        res = self.url_open(survey_url)
        self.assertEqual(
            res.status_code,
            200,
            f"url_open did not succeed for survey url at {survey_url}",
        )
        return survey_closed_text in res.content.decode('utf-8')

    def test_refuse_expires_survey(self) -> None:
        survey_url = self._send_new_survey_and_get_url()
        refuse_reason = self.env['hr.applicant.refuse.reason'].create(
            [{'name': 'Fired'}]
        )
        applicant_get_refuse_reason = self.env[
            'applicant.get.refuse.reason'
        ].create(
            [
                {
                    'refuse_reason_id': refuse_reason.id,
                    'applicant_ids': [self.test_applicant.id],
                    'duplicates': True,
                }
            ]
        )
        self.assertFalse(self._is_survey_closed(survey_url))
        applicant_get_refuse_reason.action_refuse_reason_apply()
        self.assertTrue(
            self._is_survey_closed(survey_url),
            "Refusing an applicant should expire its surveys",
        )

    def test_archive_expires_survey(self) -> None:
        survey_url = self._send_new_survey_and_get_url()
        self.assertFalse(self._is_survey_closed(survey_url))
        self.test_applicant.action_archive()
        self.assertTrue(
            self._is_survey_closed(survey_url),
            "Archiving an applicant should expire its surveys",
        )

    def test_hire_applicant_expires_survey(self) -> None:
        survey_url = self._send_new_survey_and_get_url()
        self.assertFalse(self._is_survey_closed(survey_url))
        self.test_applicant.write({'stage_id': self.stage_hired.id})
        self.assertTrue(
            self._is_survey_closed(survey_url),
            "Hiring an applicant should expire its surveys",
        )

    def test_unlink_expires_survey(self) -> None:
        survey_url = self._send_new_survey_and_get_url()
        self.assertFalse(self._is_survey_closed(survey_url))
        self.test_applicant.unlink()
        self.assertTrue(
            self._is_survey_closed(survey_url),
            "Deleting an applicant should expire its surveys",
        )
