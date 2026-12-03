import { Fragment } from 'react'

import { PageTitle } from '../../components/PageTitle'
import { GetRecurringSpendingList } from '../../components/RecurringSpending/GetRecurringSpendingList'

const RecurringSpendingList = () => {
	return (
		<Fragment>
			<PageTitle text='Spending suggestions' />
			<GetRecurringSpendingList />
		</Fragment>
	)
}

RecurringSpendingList.displayName = 'RecurringSpendingList'

export default RecurringSpendingList
