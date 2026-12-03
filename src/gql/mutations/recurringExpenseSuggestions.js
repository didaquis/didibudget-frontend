import gql from 'graphql-tag'

import { RECURRING_EXPENSE_SUGGESTION_FIELDS } from '../queries/recurringExpenseSuggestions'

export const REGISTER_RECURRING_EXPENSE_SUGGESTION = gql`
mutation registerRecurringExpenseSuggestion($isActive: Boolean!, $startDay: Int!, $endDay: Int!, $suggestedExpense: SuggestedExpenseInput!) {
	registerRecurringExpenseSuggestion(isActive: $isActive, startDay: $startDay, endDay: $endDay, suggestedExpense: $suggestedExpense) {
		...RecurringExpenseSuggestionFields
	}
}
${RECURRING_EXPENSE_SUGGESTION_FIELDS}
`

export const UPDATE_RECURRING_EXPENSE_SUGGESTION = gql`
mutation updateRecurringExpenseSuggestion($uuid: String!, $isActive: Boolean!, $startDay: Int!, $endDay: Int!, $suggestedExpense: SuggestedExpenseInput!) {
	updateRecurringExpenseSuggestion(uuid: $uuid, isActive: $isActive, startDay: $startDay, endDay: $endDay, suggestedExpense: $suggestedExpense) {
		...RecurringExpenseSuggestionFields
	}
}
${RECURRING_EXPENSE_SUGGESTION_FIELDS}
`

export const DELETE_RECURRING_EXPENSE_SUGGESTION = gql`
mutation deleteRecurringExpenseSuggestion($uuid: String!) {
	deleteRecurringExpenseSuggestion(uuid: $uuid) {
		uuid
	}
}
`
