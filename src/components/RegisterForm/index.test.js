import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MockedProvider } from '@apollo/client/testing'

import { RegisterForm } from './'

const renderForm = () => {
	render(
		<MockedProvider mocks={[]}>
			<RegisterForm activateAuth={vi.fn()} />
		</MockedProvider>
	)
}

describe('RegisterForm', () => {
	it('names the empty fields under the button', () => {
		renderForm()

		expect(screen.getByText('Add your email, a password and the password again to create an account.')).toBeVisible()
	})

	it('says when the password breaks the rules', async () => {
		const user = userEvent.setup()
		renderForm()

		await user.type(screen.getByRole('textbox', { name: /Email/ }), 'example@mail.com')
		await user.type(screen.getByLabelText(/^Password/), 'short')
		await user.type(screen.getByLabelText(/Repeat password/), 'short')

		expect(screen.getByText('The password doesn\'t follow the rules above.')).toBeVisible()
	})

	it('says when the two passwords differ', async () => {
		const user = userEvent.setup()
		renderForm()

		await user.type(screen.getByRole('textbox', { name: /Email/ }), 'example@mail.com')
		await user.type(screen.getByLabelText(/^Password/), 'ABCabc*1234')
		await user.type(screen.getByLabelText(/Repeat password/), 'ABCabc*1235')

		expect(screen.getByText('The passwords don\'t match.')).toBeVisible()
	})

	it('enables the button once every field is valid', async () => {
		const user = userEvent.setup()
		renderForm()

		await user.type(screen.getByRole('textbox', { name: /Email/ }), 'example@mail.com')
		await user.type(screen.getByLabelText(/^Password/), 'ABCabc*1234')
		await user.type(screen.getByLabelText(/Repeat password/), 'ABCabc*1234')

		expect(screen.getByRole('button', { name: 'Create account' })).toBeEnabled()
	})
})
