# -*- coding: utf-8 -*-
# Part of Odoo. See LICENSE file for full copyright and licensing details.

import pytz

from odoo import models
from odoo.osv.expression import AND


class HrAttendance(models.Model):
    _inherit = "hr.attendance"

    def _get_overtime_leave_domain(self):
        domain = super()._get_overtime_leave_domain()
        # resource_id = False => Public holidays
        return AND([domain, ['|', ('holiday_id.holiday_status_id.time_type', '=', 'leave'), ('resource_id', '=', False)]])

    def _get_expected_worked_hours(self, attendance, check_in_datetime):
        timeoff_today = self.env['hr.leave'].search([
            ('employee_id', '=', attendance.employee_id.id),
            ('state', '=', 'validate'),
            ('request_date_from', '<=', check_in_datetime.date()),
            ('request_date_to', '>=', check_in_datetime.date())
        ])

        if not timeoff_today:
            return super()._get_expected_worked_hours(attendance, check_in_datetime)
        else:
            employee_timezone = pytz.timezone(attendance.employee_id._get_tz())
            work_hours = attendance.employee_id.resource_calendar_id.attendance_ids.filtered(
                lambda a: a.dayofweek == str(check_in_datetime.weekday())
                    and (not a.two_weeks_calendar or a.week_type == str(a.get_week_type(check_in_datetime.date())))
            )
            expected_worked_hours = sum(work_hours.mapped("duration_hours"))
            scheduled_end_hour = max(work_hours.mapped("hour_to"))
            scheduled_end_dt = check_in_datetime.replace(
                hour=int(scheduled_end_hour),
                minute=int((scheduled_end_hour % 1) * 60),
                second=0
            )
            timeoff_hours_today = 0.0
            for leave in timeoff_today:
                # Convert time off start/end to employee timezone
                date_from = leave.date_from.astimezone(employee_timezone)
                date_to = leave.date_to.astimezone(employee_timezone)
                overlap_start = max(date_from, check_in_datetime.replace(hour=0, minute=0, second=0))
                overlap_end = min(date_to, check_in_datetime.replace(hour=23, minute=59, second=59))
                if overlap_start <= scheduled_end_dt <= overlap_end:
                    leave_duration_hours = (overlap_end - overlap_start).total_seconds() / 3600
                    timeoff_hours_today += leave_duration_hours
            return expected_worked_hours - timeoff_hours_today
