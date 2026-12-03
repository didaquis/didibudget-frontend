import { Fragment } from 'react'

import { PageTitle } from '../../components/PageTitle'
import { GetRecurringSpendingFormData } from '../../components/RecurringSpending/GetRecurringSpendingFormData'

const AddRecurringSpending = () => {
	return (
		<Fragment>
			<PageTitle text='Add spending suggestion' />
			<GetRecurringSpendingFormData />
		</Fragment>
	)
}

AddRecurringSpending.displayName = 'AddRecurringSpending'

export default AddRecurringSpending
