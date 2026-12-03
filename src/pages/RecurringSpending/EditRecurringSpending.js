import { Fragment } from 'react'
import { useParams } from 'react-router'

import { PageTitle } from '../../components/PageTitle'
import { GetRecurringSpendingFormData } from '../../components/RecurringSpending/GetRecurringSpendingFormData'

const EditRecurringSpending = () => {
	const { uuid } = useParams()

	return (
		<Fragment>
			<PageTitle text='Edit spending suggestion' />
			<GetRecurringSpendingFormData key={uuid} uuid={uuid} />
		</Fragment>
	)
}

EditRecurringSpending.displayName = 'EditRecurringSpending'

export default EditRecurringSpending
