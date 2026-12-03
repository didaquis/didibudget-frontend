import gql from 'graphql-tag'

const SUGGESTED_EXPENSE_FIELDS = gql`
fragment SuggestedExpenseFields on SuggestedExpense {
	category
	categoryName
	categoryEmojis
	subcategory
	subcategoryName
	subcategoryEmojis
	quantity
}
`

export const RECURRING_EXPENSE_SUGGESTION_FIELDS = gql`
fragment RecurringExpenseSuggestionFields on RecurringExpenseSuggestion {
	uuid
	isActive
	startDay
	endDay
	suggestedExpense {
		...SuggestedExpenseFields
	}
}
${SUGGESTED_EXPENSE_FIELDS}
`

export const GET_ALL_RECURRING_EXPENSE_SUGGESTIONS = gql`
query GetAllRecurringExpenseSuggestionsAndCategories ($day: Int!) {
	getRecurringExpenseSuggestionsByDay (day: $day) {
		uuid
		suggestedExpense {
			category
			categoryName
			categoryEmojis
			subcategory
			subcategoryName
			subcategoryEmojis
			quantity
		}
	}
}
`

export const LIST_RECURRING_EXPENSE_SUGGESTIONS = gql`
query GetRecurringExpenseSuggestions {
	getRecurringExpenseSuggestions {
		...RecurringExpenseSuggestionFields
	}
}
${RECURRING_EXPENSE_SUGGESTION_FIELDS}
`
