import { PartialType } from '@nestjs/swagger';
import { CreateEmployeeDTO } from './manage-employee.dto';

export class UpdateManageEmployeeDto extends PartialType(CreateEmployeeDTO) {}
