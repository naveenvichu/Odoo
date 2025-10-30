# Part of Odoo. See LICENSE file for full copyright and licensing details.

from odoo import fields, models


class HrEmployeeDeparture(models.Model):
    _inherit = 'hr.employee.departure'

    do_unassign_company_car = fields.Boolean(
        string="Release Company Car",
        default=lambda self: self.env.user.has_group('fleet.fleet_group_user'),
    )

    def action_register(self):
        super().action_register()
        for departure in self:
            if departure.do_unassign_company_car:
                departure._unassign_campany_car()

    def _unassign_campany_car(self):
        """Find all fleet.vehichle.assignation.log records that link to the employee, if there is no
        end date or end date > departure date, update the date. Also check fleet.vehicle to see if
        there is any record with its dirver_id to be the employee, set them to False."""
        self.ensure_one()
        drivers = self.employee_id.user_id.partner_id | self.employee_id.work_contact_id
        assignations_sudo = self.sudo().env['fleet.vehicle.assignation.log'].search([
            ('driver_id', 'in', drivers.ids),
            '|',
                ('date_end', '=', False),
                ('date_end', '>', self.departure_date),
        ])
        assignations_sudo.write({'date_end': self.departure_date})

        cars_sudo = self.sudo().env['fleet.vehicle'].search([('driver_id', 'in', drivers.ids)])
        if cars_sudo:
            cars_sudo.write({'driver_id': False, 'driver_employee_id': False})
            for car in cars_sudo:
                self.employee_id.message_post(body=self.env._(
                    "The vehicle %(car)s has been freed",
                    car=car.display_name,
                ))
                car.message_post(body=self.env._(
                    "The vehicle has been freed due to the end of collaboration with %(employee)s",
                    employee=self.employee_id.name,
                ))

        cars_sudo = self.sudo().env['fleet.vehicle'].search([('future_driver_id', 'in', drivers.ids)])
        if cars_sudo:
            cars_sudo.write({'future_driver_id': False, 'future_driver_employee_id': False})
            for car in cars_sudo:
                self.employee_id.message_post(body=self.env._(
                    "Employee has been removed from %(car)s future driver list",
                    car=car.display_name,
                ))
                car.message_post(body=self.env._(
                    "The future driver has been freed due to the end of collaboration with %(employee)s",
                    employee=self.employee_id.name,
                ))
