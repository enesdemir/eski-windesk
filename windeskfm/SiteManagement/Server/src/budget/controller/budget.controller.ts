import { Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { BudgetService } from '../services/budget.service';

@ApiTags('Document')
@ApiBearerAuth('JWT-auth')
@Controller('budgetTree')
export class BudgetController {
  constructor(private readonly budgetTreeService: BudgetService) {}

  @Post('createBudget')
  createBudgetViaExcel() {}
}
