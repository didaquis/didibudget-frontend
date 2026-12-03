import PropTypes from 'prop-types'

/**
 * Sentence that names the empty fields that keep a form from being sent
 * @example describeMissingFields(['an amount', 'a category'], 'save') // 'Add an amount and a category to save.'
 */
export const describeMissingFields = (fields, action) => {
	if (fields.length === 0) {
		return null
	}

	const list = fields.length === 1 ? fields[0] : `${fields.slice(0, -1).join(', ')} and ${fields.at(-1)}`

	return `Add ${list} to ${action}.`
}

/* With no message the line stays in place, invisible, so the layout doesn't jump */
export const SubmitButtonHelper = ({ message = null }) => {
	return (
		<small
			id="submitHelp"
			className={`d-block text-white-50 mt-1 ${message ? '' : 'invisible'}`}
		>
			{message ?? ' '}
		</small>
	)
}

SubmitButtonHelper.propTypes = {
	message: PropTypes.string
}
