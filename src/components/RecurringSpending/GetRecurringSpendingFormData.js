import PropTypes from 'prop-types'
import { useQuery } from '@apollo/client'

import { Spinner } from '../Spinner'
import { ErrorAlert } from '../ErrorAlert'
import { EmptyState } from '../EmptyState'
import { RecurringSpendingForm } from './RecurringSpendingForm'

import { LIST_EXPENSE_CATEGORIES, GET_MOST_USED_EXPENSE_CATEGORIES } from '../../gql/queries/expenseCategories'
import { LIST_RECURRING_EXPENSE_SUGGESTIONS } from '../../gql/queries/recurringExpenseSuggestions'

const DAYS_OF_HISTORY = 90
const NUMBER_OF_FREQUENT_CATEGORIES = 5

/**
 * Loads what the spending suggestion form needs. With a uuid it also loads the suggestion to edit:
 * there is no query by uuid, and the whole list is short.
 */
export const GetRecurringSpendingFormData = ({ uuid }) => {
	const isEditing = Boolean(uuid)

	const categories = useQuery(LIST_EXPENSE_CATEGORIES, { fetchPolicy: 'no-cache' })
	const frequent = useQuery(GET_MOST_USED_EXPENSE_CATEGORIES, {
		variables: { days: DAYS_OF_HISTORY, limit: NUMBER_OF_FREQUENT_CATEGORIES },
		fetchPolicy: 'no-cache'
	})
	const suggestions = useQuery(LIST_RECURRING_EXPENSE_SUGGESTIONS, { fetchPolicy: 'no-cache', skip: !isEditing })

	if (categories.loading || frequent.loading || suggestions.loading) { return <Spinner /> }
	if (categories.error) { return <ErrorAlert errorMessage={categories.error.message} /> }
	if (suggestions.error) { return <ErrorAlert errorMessage={suggestions.error.message} /> }

	if (frequent.error) {
		console.error('Failed to load the most used expense categories:', frequent.error.message)
	}

	const frequentCategories = frequent.error ? [] : frequent.data.getMostUsedExpenseCategories

	if (!isEditing) {
		return <RecurringSpendingForm categories={categories.data.getExpenseCategory} frequentCategories={frequentCategories} />
	}

	const suggestion = suggestions.data.getRecurringExpenseSuggestions.find(item => item.uuid === uuid)

	if (!suggestion) {
		return <EmptyState message="This spending suggestion does not exist." />
	}

	return <RecurringSpendingForm categories={categories.data.getExpenseCategory} frequentCategories={frequentCategories} suggestion={suggestion} />
}

GetRecurringSpendingFormData.propTypes = {
	uuid: PropTypes.string
}
