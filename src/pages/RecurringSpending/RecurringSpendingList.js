import { Fragment } from 'react'

import { PageTitle } from '../../components/PageTitle'
import { GetRecurringSpendingList } from '../../components/RecurringSpending/GetRecurringSpendingList'

const RecurringSpendingList = () => {
	return (
		<Fragment>
			<PageTitle text='Recurring spending' />
			<GetRecurringSpendingList />
		</Fragment>
	)
}

RecurringSpendingList.displayName = 'RecurringSpendingList'

export default RecurringSpendingList
