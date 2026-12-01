import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
} from '@nestjs/common';
import { UserId } from '@common/decorators/current-user.decorator';
import {
  CreateAccountDto,
  CreateAccountUseCase,
  DeleteAccountUseCase,
  GetAccountByIdUseCase,
  GetAccountsUseCase,
  UpdateAccountDto,
  UpdateAccountUseCase,
} from '@modules/accounts/application';

@Controller('accounts')
export class AccountController {
  constructor(
    private readonly getAccountsUseCase: GetAccountsUseCase,
    private readonly getAccountByIdUseCase: GetAccountByIdUseCase,
    private readonly createAccountUseCase: CreateAccountUseCase,
    private readonly updateAccountUseCase: UpdateAccountUseCase,
    private readonly deleteAccountUseCase: DeleteAccountUseCase,
  ) {}

  @Get()
  findAll(@UserId() userId: number) {
    return this.getAccountsUseCase.execute(userId);
  }

  @Get(':id')
  findOne(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.getAccountByIdUseCase.execute(id, userId);
  }

  @Post()
  create(@UserId() userId: number, @Body() dto: CreateAccountDto) {
    return this.createAccountUseCase.execute(userId, dto);
  }

  @Put(':id')
  update(
    @UserId() userId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAccountDto,
  ) {
    return this.updateAccountUseCase.execute(id, userId, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  delete(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.deleteAccountUseCase.execute(id, userId);
  }
}
