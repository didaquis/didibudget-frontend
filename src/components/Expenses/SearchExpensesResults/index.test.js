import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { SearchExpensesResults } from './'

const categories = [
	{
		_id: 'category-id-1',
		name: 'Private vehicles',
		uuid: 'category-uuid-1',
		subcategories: [
			{ _id: 'subcategory-id-1', name: 'Fuel', uuid: 'subcategory-uuid-1' }
		]
	},
	{
		_id: 'category-id-2',
		name: 'Groceries, personal care products',
		uuid: 'category-uuid-2',
		subcategories: []
	}
]

const firstOfFebruary = String(Date.parse('2026-02-01T12:00:00.000Z'))

const searchResult = {
	expenses: [
		{
			uuid: 'expense-uuid-1',
			date: firstOfFebruary,
			category: 'category-id-1',
			subcategory: 'subcategory-id-1',
			quantity: 64.2,
			currencyISO: 'EUR'
		},
		{
			uuid: 'expense-uuid-2',
			date: firstOfFebruary,
			category: 'category-id-2',
			subcategory: null,
			quantity: 23.15,
			currencyISO: 'EUR'
		}
	],
	pagination: { currentPage: 1, totalPages: 3, totalCount: 37 },
	totalSum: 1284.6,
	currencyISO: 'EUR',
	breakdown: [
		{ category: 'category-id-1', subcategory: 'subcategory-id-1', sum: 612.4, count: 18 },
		{ category: 'category-id-2', subcategory: null, sum: 672.2, count: 19 }
	]
}

const manyCategories = Array.from({ length: 7 }, (_, index) => ({
	_id: `many-category-id-${index + 1}`,
	name: `Category ${index + 1}`,
	uuid: `many-category-uuid-${index + 1}`,
	subcategories: []
}))

const getResultWithBreakdownOf = (numberOfRows) => ({
	...searchResult,
	breakdown: manyCategories.slice(0, numberOfRows).map((category, index) => ({
		category: category._id,
		subcategory: null,
		sum: 100 - index,
		count: 1
	}))
})

const getBreakdownRows = () => within(screen.getByRole('region', { name: 'Search summary' })).getAllByRole('listitem')

describe('SearchExpensesResults', () => {
	afterEach(() => {
		vi.unstubAllEnvs()
	})

	it('should display the total amount and the number of spends', () => {
		render(<SearchExpensesResults searchResult={searchResult} categories={categories} onChangePage={vi.fn()} />)

		expect(screen.getByText('1284.60 €')).toBeVisible()
		expect(screen.getByText('37 spends')).toBeVisible()
	})

	it('should display the breakdown rows in the order returned by the backend, with resolved names', () => {
		render(<SearchExpensesResults searchResult={searchResult} categories={categories} onChangePage={vi.fn()} />)

		const summary = screen.getByRole('region', { name: 'Search summary' })
		const items = within(summary).getAllByRole('listitem')

		expect(items).toHaveLength(2)
		expect(items[0]).toHaveTextContent(/^Private vehicles › Fuel18 spends612\.40 €$/)
		expect(items[1]).toHaveTextContent(/^Groceries, personal care products19 spends672\.20 €$/)
	})

	it('should label a single spend in the singular', () => {
		const singleExpenseResult = {
			...searchResult,
			pagination: { currentPage: 1, totalPages: 1, totalCount: 1 },
			breakdown: [
				{ category: 'category-id-1', subcategory: 'subcategory-id-1', sum: 64.2, count: 1 }
			]
		}

		render(<SearchExpensesResults searchResult={singleExpenseResult} categories={categories} onChangePage={vi.fn()} />)

		expect(screen.getAllByText('1 spend')).toHaveLength(2)
		expect(screen.queryByText('1 spends')).not.toBeInTheDocument()
	})

	it('should display one table row per expense, with the date and the resolved names', () => {
		render(<SearchExpensesResults searchResult={searchResult} categories={categories} onChangePage={vi.fn()} />)

		expect(screen.getAllByText('2026-02-01')).toHaveLength(2)
		expect(screen.getByText('64.20 €')).toBeVisible()
		expect(screen.getByText('23.15 €')).toBeVisible()
	})

	it('should keep the day of a spending when the device is far east of UTC', () => {
		vi.stubEnv('TZ', 'Pacific/Kiritimati')

		render(<SearchExpensesResults searchResult={searchResult} categories={categories} onChangePage={vi.fn()} />)

		expect(screen.getAllByText('2026-02-01')).toHaveLength(2)
	})

	it('should render nothing instead of the literal "null" when a category cannot be resolved', () => {
		const resultWithDeletedCategory = {
			...searchResult,
			expenses: [
				{
					uuid: 'expense-uuid-3',
					date: firstOfFebruary,
					category: 'deleted-category-id',
					subcategory: null,
					quantity: 10,
					currencyISO: 'EUR'
				}
			]
		}

		render(<SearchExpensesResults searchResult={resultWithDeletedCategory} categories={categories} onChangePage={vi.fn()} />)

		expect(screen.getByRole('cell', { name: '' })).toBeVisible()
		expect(screen.queryByText('null')).not.toBeInTheDocument()
	})

	it('should not offer any action to delete an expense', () => {
		render(<SearchExpensesResults searchResult={searchResult} categories={categories} onChangePage={vi.fn()} />)

		expect(screen.queryByText('Delete')).not.toBeInTheDocument()
	})

	it('should tell the user nothing matched when the search returns nothing', () => {
		const emptyResult = {
			...searchResult,
			expenses: [],
			pagination: { currentPage: 1, totalPages: 0, totalCount: 0 },
			totalSum: 0,
			breakdown: []
		}

		render(<SearchExpensesResults searchResult={emptyResult} categories={categories} onChangePage={vi.fn()} />)

		expect(screen.getByRole('status')).toHaveTextContent('No spending matches this search')
	})

	it('should show only the first five breakdown rows when there are more', () => {
		render(<SearchExpensesResults searchResult={getResultWithBreakdownOf(7)} categories={manyCategories} onChangePage={vi.fn()} />)

		const rows = getBreakdownRows()

		expect(rows).toHaveLength(5)
		expect(rows[0]).toHaveTextContent('Category 1')
		expect(rows[4]).toHaveTextContent('Category 5')
		expect(screen.queryByText('Category 6')).not.toBeInTheDocument()
	})

	it('should show every breakdown row on demand, and go back to the first five', async () => {
		const user = userEvent.setup()

		render(<SearchExpensesResults searchResult={getResultWithBreakdownOf(7)} categories={manyCategories} onChangePage={vi.fn()} />)

		await user.click(screen.getByRole('button', { name: 'Show more' }))

		expect(getBreakdownRows()).toHaveLength(7)
		expect(screen.getByRole('button', { name: 'Show less' })).toHaveAttribute('aria-expanded', 'true')

		await user.click(screen.getByRole('button', { name: 'Show less' }))

		expect(getBreakdownRows()).toHaveLength(5)
		expect(screen.getByRole('button', { name: 'Show more' })).toHaveAttribute('aria-expanded', 'false')
	})

	it('should show the whole breakdown without any button when it has five rows or fewer', () => {
		render(<SearchExpensesResults searchResult={getResultWithBreakdownOf(5)} categories={manyCategories} onChangePage={vi.fn()} />)

		expect(getBreakdownRows()).toHaveLength(5)
		expect(screen.queryByRole('button', { name: /^Show/ })).not.toBeInTheDocument()
	})
})
