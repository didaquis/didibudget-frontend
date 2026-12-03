import { useState, Fragment } from 'react'
import { useMutation } from '@apollo/client'
import PropTypes from 'prop-types'

import { ErrorAlert } from '../ErrorAlert'
import { SubmitButton } from '../SubmitButton'
import { SubmitButtonHelper, describeMissingFields } from '../SubmitButtonHelper'

import { useInputValue } from '../../hooks/useInputValue'
import { isValidEmail, isValidPassword, validateRegisterForm } from '../../utils/validations'

import { REGISTER } from '../../gql/mutations/auth'

const describeRegisterProblem = (email, password, repeatPassword) => {
	const missing = [!email && 'your email', !password && 'a password', !repeatPassword && 'the password again'].filter(Boolean)
	if (missing.length > 0) {
		return describeMissingFields(missing, 'create an account')
	}

	if (!isValidEmail(email)) {
		return 'Enter a valid email address.'
	}

	if (!isValidPassword(password)) {
		return 'The password doesn\'t follow the rules above.'
	}

	return password === repeatPassword ? null : 'The passwords don\'t match.'
}

export const RegisterForm = ({ activateAuth }) => {

	const [isDisabled, setIsDisabled] = useState(false)
	const [isLoading, setIsLoading] = useState(false)
	const [error, setError] = useState(null)

	const [registerUser] = useMutation(REGISTER)

	const email = useInputValue('')
	const password = useInputValue('')
	const repeatPassword = useInputValue('')

	const handleSubmit = (event) => {
		event.preventDefault()
		setIsDisabled(true)
		setIsLoading(true)
		setError(null)

		const variables = { email: email.value, password: password.value }

		registerUser({ variables }).then(({ data }) => {
			const { token } = data.registerUser
			activateAuth(token)
		}).catch(e => {
			setError(e.message)
			setIsDisabled(false)
			setIsLoading(false)
		})
	}

	return (
		<Fragment>
			<div className="row justify-content-center">
				<form className="col-md-8" onSubmit={handleSubmit}>
					<div className="col mb-4">
						<label htmlFor="inputEmailRegisterForm" className="form-label text-light">Email <span className="text-danger">*</span></label>
						<input
							disabled={isDisabled}
							type='email'
							name="email"
							autoComplete="username"
							className="form-control"
							id="inputEmailRegisterForm"
							{...email}
							required
							autoFocus
						/>
					</div>
					<div className="col mb-4">
						<label htmlFor="inputPasswordRegisterForm" className="form-label text-light">Password <span className="text-danger">*</span></label>
						<input
							disabled={isDisabled}
							className="form-control"
							id="inputPasswordRegisterForm"
							type='password'
							name="password"
							autoComplete="new-password"
							{...password}
							required
							pattern="^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])[0-9a-zA-Z!*^?+-_@#$%&]{8,}$"
						/>
						<small id="passwordHelp" className="form-text text-white-50 d-block">At least 8 characters, including a number, a lowercase letter and an uppercase letter. No spaces.</small>
					</div>
					<div className="col mb-4">
						<label htmlFor="inputRepeatPasswordRegisterForm" className="form-label text-light">Repeat password <span className="text-danger">*</span></label>
						<input
							disabled={isDisabled}
							className="form-control"
							id="inputRepeatPasswordRegisterForm"
							type='password'
							name="repeatPassword"
							autoComplete="new-password"
							{...repeatPassword}
							required
							pattern="^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])[0-9a-zA-Z!*^?+-_@#$%&]{8,}$"
						/>
					</div>

					<SubmitButton disabled={isDisabled || !validateRegisterForm(email.value, password.value, repeatPassword.value)}>
						{
							(!isLoading)
								?
								'Create account'
								:
								<Fragment>
									<span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
									<span>Creating account…</span>
								</Fragment>
						}
					</SubmitButton>
					<SubmitButtonHelper message={describeRegisterProblem(email.value, password.value, repeatPassword.value)} />
					{
						error && <ErrorAlert errorMessage={error} variant="form" />
					}
				</form>
			</div>
		</Fragment>
	)
}

RegisterForm.propTypes = {
	activateAuth: PropTypes.func.isRequired,
}
