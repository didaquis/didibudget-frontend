import { useQuery } from '@apollo/client'

import { Spinner } from '../Spinner'
import { ErrorAlert } from '../ErrorAlert'
import { ListOfRecurringSpending } from './ListOfRecurringSpending'

import { LIST_RECURRING_EXPENSE_SUGGESTIONS } from '../../gql/queries/recurringExpenseSuggestions'

export const GetRecurringSpendingList = () => {
	const { loading, error, data, refetch } = useQuery(LIST_RECURRING_EXPENSE_SUGGESTIONS, { fetchPolicy: 'no-cache' })

	if (loading) { return <Spinner /> }
	if (error) { return <ErrorAlert errorMessage={error.message} /> }

	return <ListOfRecurringSpending suggestions={data.getRecurringExpenseSuggestions} refetch={refetch} />
}
