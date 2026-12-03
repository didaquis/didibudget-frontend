import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router'
import { MockedProvider } from '@apollo/client/testing'

import { RecurringSpendingForm } from './index'
import { REGISTER_RECURRING_EXPENSE_SUGGESTION, UPDATE_RECURRING_EXPENSE_SUGGESTION } from '../../../gql/mutations/recurringExpenseSuggestions'

const categories = [
	{
		_id: 'category-id-1',
		name: 'Home',
		emojis: ['🏠'],
		uuid: 'category-uuid-1',
		subcategories: [{ _id: 'subcategory-id-1', name: 'Electricity bill', uuid: 'subcategory-uuid-1' }]
	},
	{
		_id: 'category-id-2',
		name: 'Taxes',
		emojis: ['🏛'],
		uuid: 'category-uuid-2',
		subcategories: []
	}
]

const frequentCategories = [
	{
		category: 'category-id-2',
		categoryName: 'Taxes',
		categoryEmojis: ['🏛'],
		subcategory: null,
		subcategoryName: null,
		subcategoryEmojis: []
	}
]

const suggestion = {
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
		subcategoryEmojis: [],
		quantity: 50
	}
}

const savedSuggestion = (fields) => {
	return {
		__typename: 'RecurringExpenseSuggestion',
		uuid: 'suggestion-uuid-1',
		...fields,
		suggestedExpense: {
			__typename: 'SuggestedExpense',
			category: 'category-id-2',
			categoryName: 'Taxes',
			categoryEmojis: ['🏛'],
			subcategory: null,
			subcategoryName: null,
			subcategoryEmojis: [],
			quantity: 12.4
		}
	}
}

const registerMutation = {
	request: {
		query: REGISTER_RECURRING_EXPENSE_SUGGESTION,
		variables: {
			isActive: true,
			startDay: 5,
			endDay: 20,
			suggestedExpense: { category: 'category-id-2', subcategory: null, quantity: 12.4 }
		}
	},
	result: { data: { registerRecurringExpenseSuggestion: savedSuggestion({ isActive: true, startDay: 5, endDay: 20 }) } }
}

const updateMutation = {
	request: {
		query: UPDATE_RECURRING_EXPENSE_SUGGESTION,
		variables: {
			uuid: 'suggestion-uuid-1',
			isActive: false,
			startDay: 1,
			endDay: 5,
			suggestedExpense: { category: 'category-id-2', subcategory: null, quantity: 50 }
		}
	},
	result: { data: { updateRecurringExpenseSuggestion: savedSuggestion({ isActive: false, startDay: 1, endDay: 5 }) } }
}

const renderForm = ({ mocks = [], suggestionToEdit } = {}) => {
	render(
		<MockedProvider mocks={mocks}>
			<MemoryRouter initialEntries={['/form']}>
				<Routes>
					<Route path="/form" element={<RecurringSpendingForm categories={categories} frequentCategories={frequentCategories} suggestion={suggestionToEdit} />} />
					<Route path="/spending-suggestion/list" element={<p>Spending suggestions list</p>} />
				</Routes>
			</MemoryRouter>
		</MockedProvider>
	)
}

describe('RecurringSpendingForm', () => {
	describe('when adding', () => {
		it('keeps saving disabled until an amount and a category are given', async () => {
			const user = userEvent.setup()
			renderForm()

			await user.type(screen.getByLabelText(/Amount/), '12.40')

			expect(screen.getByRole('button', { name: 'Save suggestion' })).toBeDisabled()
		})

		it('explains the chosen range', async () => {
			const user = userEvent.setup()
			renderForm()

			await user.selectOptions(screen.getByLabelText(/First day/), '1')
			await user.selectOptions(screen.getByLabelText(/Last day/), '5')

			expect(screen.getByText('Suggested on the dashboard from day 1 to day 5.')).toBeVisible()
		})

		it('moves Last day along when First day passes it', async () => {
			const user = userEvent.setup()
			renderForm()

			await user.selectOptions(screen.getByLabelText(/Last day/), '5')
			await user.selectOptions(screen.getByLabelText(/First day/), '28')

			expect(screen.getByLabelText(/Last day/)).toHaveValue('28')
		})

		it('marks Last day as invalid when it is before First day', async () => {
			const user = userEvent.setup()
			renderForm()

			await user.selectOptions(screen.getByLabelText(/First day/), '28')
			await user.selectOptions(screen.getByLabelText(/Last day/), '3')

			expect(screen.getByLabelText(/Last day/)).toHaveAccessibleDescription('Last day can\'t be before first day.')
		})

		it('keeps saving disabled when Last day is before First day', async () => {
			const user = userEvent.setup()
			renderForm()

			await user.type(screen.getByLabelText(/Amount/), '12.40')
			await user.click(screen.getByRole('button', { name: /Taxes/ }))
			await user.selectOptions(screen.getByLabelText(/First day/), '28')
			await user.selectOptions(screen.getByLabelText(/Last day/), '3')

			expect(screen.getByRole('button', { name: 'Save suggestion' })).toBeDisabled()
		})

		it('names the empty fields under the button', async () => {
			const user = userEvent.setup()
			renderForm()

			expect(screen.getByText('Add an amount and a category to save.')).toBeVisible()

			await user.type(screen.getByLabelText(/Amount/), '12.40')

			expect(screen.getByText('Add a category to save.')).toBeVisible()
		})

		it('marks a zero amount as invalid', async () => {
			const user = userEvent.setup()
			renderForm()

			await user.type(screen.getByLabelText(/Amount/), '0')

			expect(screen.getByLabelText(/Amount/)).toHaveAccessibleDescription('Enter an amount above 0, with up to two decimals.')
		})

		it('does not offer pausing', () => {
			renderForm()

			expect(screen.queryByRole('switch', { name: 'Suggest on the dashboard' })).not.toBeInTheDocument()
		})

		it('saves the spending suggestion and goes back to the list', async () => {
			const user = userEvent.setup()
			renderForm({ mocks: [registerMutation] })

			await user.type(screen.getByLabelText(/Amount/), '12.40')
			await user.selectOptions(screen.getByLabelText(/First day/), '5')
			await user.selectOptions(screen.getByLabelText(/Last day/), '20')
			await user.click(screen.getByRole('button', { name: /Taxes/ }))
			await user.click(screen.getByRole('button', { name: 'Save suggestion' }))

			expect(await screen.findByText('Spending suggestions list')).toBeVisible()
		})

		it('stays on the form and shows the error when saving fails', async () => {
			const user = userEvent.setup()
			renderForm({ mocks: [{ ...registerMutation, result: undefined, error: new Error('Something went wrong') }] })

			await user.type(screen.getByLabelText(/Amount/), '12.40')
			await user.selectOptions(screen.getByLabelText(/First day/), '5')
			await user.selectOptions(screen.getByLabelText(/Last day/), '20')
			await user.click(screen.getByRole('button', { name: /Taxes/ }))
			await user.click(screen.getByRole('button', { name: 'Save suggestion' }))

			expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong')
		})
	})

	describe('when editing', () => {
		it('fills the fields with the spending suggestion', () => {
			renderForm({ suggestionToEdit: suggestion })

			expect(screen.getByLabelText(/Amount/)).toHaveValue(50)
			expect(screen.getByLabelText(/First day/)).toHaveValue('1')
			expect(screen.getByLabelText(/Last day/)).toHaveValue('5')
			expect(screen.getByText(/Home › Electricity bill/)).toBeVisible()
		})

		it('shows whether it is suggested on the dashboard', () => {
			renderForm({ suggestionToEdit: { ...suggestion, isActive: false } })

			expect(screen.getByRole('switch', { name: 'Suggest on the dashboard' })).not.toBeChecked()
		})

		it('says a paused spending suggestion is not suggested', async () => {
			const user = userEvent.setup()
			renderForm({ suggestionToEdit: suggestion })

			await user.click(screen.getByRole('switch', { name: 'Suggest on the dashboard' }))

			expect(screen.getByText('Paused. It is not suggested on the dashboard.')).toBeVisible()
		})

		it('says when a paused spending suggestion would be suggested', () => {
			renderForm({ suggestionToEdit: { ...suggestion, isActive: false } })

			expect(screen.getByText('When on, it is suggested from day 1 to day 5.')).toBeVisible()
		})

		it('keeps saving disabled until a field changes', () => {
			renderForm({ suggestionToEdit: suggestion })

			expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()
			expect(screen.getByText('Change a field to save.')).toBeVisible()
		})

		it('enables saving once a field changes', async () => {
			const user = userEvent.setup()
			renderForm({ suggestionToEdit: suggestion })

			await user.selectOptions(screen.getByLabelText(/Last day/), '6')

			expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled()
		})

		it('saves a paused spending suggestion without its old subcategory', async () => {
			const user = userEvent.setup()
			renderForm({ suggestionToEdit: suggestion, mocks: [updateMutation] })

			await user.click(screen.getByRole('switch', { name: 'Suggest on the dashboard' }))
			await user.click(screen.getByRole('button', { name: 'Change' }))
			await user.click(screen.getByRole('button', { name: /Taxes/ }))
			await user.click(screen.getByRole('button', { name: 'Save changes' }))

			expect(await screen.findByText('Spending suggestions list')).toBeVisible()
		})
	})
})
