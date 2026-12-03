import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { MockedProvider } from '@apollo/client/testing'

import { ListOfRecurringSpending } from './index'
import { DELETE_RECURRING_EXPENSE_SUGGESTION } from '../../../gql/mutations/recurringExpenseSuggestions'

const electricity = {
	uuid: 'suggestion-uuid-1',
	isActive: true,
	startDay: 1,
	endDay: 5,
	suggestedExpense: {
		category: 'category-id-1',
		categoryName: 'Home',
		categoryEmojis: ['🏠'],
		subcategory: 'subcategory-id-1',
		subcategoryName: 'Electricity bill',
		subcategoryEmojis: ['💡'],
		quantity: 50
	}
}

const gym = {
	uuid: 'suggestion-uuid-2',
	isActive: false,
	startDay: 28,
	endDay: 3,
	suggestedExpense: {
		category: 'category-id-2',
		categoryName: 'Sport',
		categoryEmojis: [],
		subcategory: null,
		subcategoryName: null,
		subcategoryEmojis: [],
		quantity: 30
	}
}

const deleteMutation = {
	request: { query: DELETE_RECURRING_EXPENSE_SUGGESTION, variables: { uuid: 'suggestion-uuid-1' } },
	result: { data: { deleteRecurringExpenseSuggestion: { __typename: 'RecurringExpenseSuggestion', uuid: 'suggestion-uuid-1' } } }
}

const renderList = ({ suggestions = [electricity, gym], refetch = vi.fn(), state = null, mocks = [] } = {}) => {
	render(
		<MockedProvider mocks={mocks}>
			<MemoryRouter initialEntries={[{ pathname: '/spending-suggestion/list', state }]}>
				<ListOfRecurringSpending suggestions={suggestions} refetch={refetch} />
			</MemoryRouter>
		</MockedProvider>
	)
}

const getRow = (name) => {
	return screen.getAllByRole('listitem').find(item => item.textContent.includes(name))
}

describe('ListOfRecurringSpending', () => {
	it('shows the name, days and amount of each spending suggestion', () => {
		renderList()

		const row = getRow('Home › Electricity bill')

		expect(row).toHaveTextContent('Days 1 to 5 · 50 €')
	})

	it('marks a paused spending suggestion', () => {
		renderList()

		expect(getRow('Sport')).toHaveTextContent('Days 28 to 3 · 30 € · Paused')
	})

	it('does not mark an active spending suggestion as paused', () => {
		renderList()

		expect(getRow('Home › Electricity bill')).not.toHaveTextContent('Paused')
	})

	it('links each row to its edit screen', () => {
		renderList()

		const row = within(getRow('Home › Electricity bill'))

		expect(row.getByRole('link', { name: 'Edit Home › Electricity bill, 50\u00a0€' })).toHaveAttribute('href', '/spending-suggestion/edit/suggestion-uuid-1')
	})

	it('links to the add screen', () => {
		renderList()

		expect(screen.getByRole('link', { name: 'Add spending suggestion' })).toHaveAttribute('href', '/spending-suggestion/add')
	})

	it('reloads the list after deleting a spending suggestion', async () => {
		const user = userEvent.setup()
		const refetch = vi.fn()
		renderList({ refetch, mocks: [deleteMutation] })

		await user.click(within(getRow('Home › Electricity bill')).getByRole('button', { name: /^Delete/ }))
		await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }))

		await waitFor(() => expect(refetch).toHaveBeenCalledTimes(1))
	})

	it('says there is nothing yet when the list is empty', () => {
		renderList({ suggestions: [] })

		expect(screen.getByText('No spending suggestions yet.')).toBeVisible()
	})

	it('explains that suggestions log no spending until saved on the dashboard', () => {
		renderList()

		expect(screen.getByText('Each suggestion shows on the dashboard on its days. No spending is logged until you tap Save there.')).toBeVisible()
	})

	it('shows the notice passed by the form after saving', () => {
		renderList({ state: { notice: { id: 1, message: '50 € · Home › Electricity bill' } } })

		expect(screen.getByText('50 € · Home › Electricity bill')).toBeInTheDocument()
	})
})
