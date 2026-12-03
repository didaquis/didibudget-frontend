import { render, screen } from '@testing-library/react'

import { SubmitButtonHelper, describeMissingFields } from './'

describe('SubmitButtonHelper', () => {
	it('shows the message it receives', () => {
		render(<SubmitButtonHelper message="Add an amount to save." />)

		expect(screen.getByText('Add an amount to save.')).toBeVisible()
	})

	it('keeps its line hidden when there is no message', () => {
		render(<SubmitButtonHelper />)

		expect(screen.queryByText(/\w/)).not.toBeInTheDocument()
	})
})

describe('describeMissingFields', () => {
	it('names a single field', () => {
		expect(describeMissingFields(['a category'], 'save')).toBe('Add a category to save.')
	})

	it('joins two fields with and', () => {
		expect(describeMissingFields(['an amount', 'a category'], 'save')).toBe('Add an amount and a category to save.')
	})

	it('joins three fields with a comma and and', () => {
		expect(describeMissingFields(['your email', 'a password', 'the password again'], 'create an account'))
			.toBe('Add your email, a password and the password again to create an account.')
	})

	it('returns nothing when no field is missing', () => {
		expect(describeMissingFields([], 'save')).toBeNull()
	})
})
