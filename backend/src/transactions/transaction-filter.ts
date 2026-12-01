/** FR5: search criteria for the transaction list. Every field is optional. */
export interface TransactionFilter {
  type?: string;
  accountId?: number;
  categoryId?: number;
  tagId?: number;
  from?: string;
  to?: string;
  minAmount?: number;
  maxAmount?: number;
  search?: string;
}
