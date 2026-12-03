import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { MockedProvider } from '@apollo/client/testing'

import { GetRecurringSpendingFormData } from './GetRecurringSpendingFormData'
import { LIST_EXPENSE_CATEGORIES, GET_MOST_USED_EXPENSE_CATEGORIES } from '../../gql/queries/expenseCategories'
import { LIST_RECURRING_EXPENSE_SUGGESTIONS } from '../../gql/queries/recurringExpenseSuggestions'

const mocks = [
	{
		request: { query: LIST_EXPENSE_CATEGORIES },
		result: { data: { getExpenseCategory: [] } }
	},
	{
		request: { query: GET_MOST_USED_EXPENSE_CATEGORIES },
		variableMatcher: () => true,
		result: { data: { getMostUsedExpenseCategories: [] } }
	},
	{
		request: { query: LIST_RECURRING_EXPENSE_SUGGESTIONS },
		result: { data: { getRecurringExpenseSuggestions: [] } }
	}
]

describe('GetRecurringSpendingFormData', () => {
	it('says the spending suggestion does not exist when its uuid is unknown', async () => {
		render(
			<MockedProvider mocks={mocks}>
				<MemoryRouter>
					<GetRecurringSpendingFormData uuid="missing-uuid" />
				</MemoryRouter>
			</MockedProvider>
		)

		expect(await screen.findByText('This spending suggestion does not exist.')).toBeVisible()
	})
})
