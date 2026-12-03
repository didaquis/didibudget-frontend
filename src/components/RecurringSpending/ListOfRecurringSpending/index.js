import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { useMutation } from '@apollo/client'
import { Link, useLocation, useNavigate } from 'react-router'
import { BsPencil } from 'react-icons/bs'

import { EmptyState } from '../../EmptyState'
import { ButtonDelete } from '../../ButtonDelete'
import { SuccessToast } from '../../SuccessToast'
import { EmojiListFromCategoryOrSubcategory } from '../../EmojiListFromCategoryOrSubcategory'
import { buildLeafFromNames } from '../../Expenses/CategoryPicker/utils'

import { DELETE_RECURRING_EXPENSE_SUGGESTION } from '../../../gql/mutations/recurringExpenseSuggestions'
import { formatAmount } from '../../../utils/currency'
import { formatDayRange } from '../utils'

import './styles.css'

const buildRow = (suggestion) => {
	const leaf = buildLeafFromNames(suggestion.suggestedExpense)
	const amount = formatAmount(suggestion.suggestedExpense.quantity)
	const days = formatDayRange(suggestion.startDay, suggestion.endDay)

	return {
		uuid: suggestion.uuid,
		isActive: suggestion.isActive,
		name: leaf.label,
		emojis: leaf.emojis,
		amount,
		days,
		record: { name: leaf.label, date: days, amount }
	}
}

export const ListOfRecurringSpending = ({ suggestions, refetch }) => {
	const location = useLocation()
	const navigate = useNavigate()
	// Read once: the router state is cleared right after, so a reload doesn't repeat the toast
	const [notice] = useState(() => location.state?.notice ?? null)

	const [deleteSuggestion] = useMutation(DELETE_RECURRING_EXPENSE_SUGGESTION)

	useEffect(() => {
		if (location.state?.notice) {
			navigate(location.pathname, { replace: true, state: null })
		}
	}, [location.state, location.pathname, navigate])

	const rows = suggestions.map(buildRow)

	return (
		<section>
			<SuccessToast notice={notice} />

			<p className="text-white-50">Each suggestion shows on the dashboard on its days. No spending is logged until you tap Save there.</p>

			<div className="d-grid d-md-block mb-4">
				<Link to="/spending-suggestion/add" className="btn btn-lg btn-outline-info">Add spending suggestion</Link>
			</div>

			{
				rows.length === 0
					? <EmptyState message="No spending suggestions yet." />
					: (
						<ul className="list-group list-group-flush">
							{
								rows.map(row => (
									<li className="list-group-item bg-dark text-light border-secondary px-0 py-3" key={row.uuid}>
										<div className="d-flex align-items-center gap-3">
											<div className={`flex-grow-1 ${row.isActive ? '' : 'text-white-50'}`}>
												<p className="mb-0">{row.name} <EmojiListFromCategoryOrSubcategory emojis={row.emojis} /></p>
												<p className="mb-0 small text-white-50">
													<span className="text-nowrap">{row.days}</span> · <span className={`text-nowrap ${row.isActive ? 'text-light' : ''}`}>{row.amount}</span>
													{
														!row.isActive && <> · <span className="text-nowrap">Paused</span></>
													}
												</p>
											</div>
											<div className="d-flex align-items-center">
												<Link to={`/spending-suggestion/edit/${row.uuid}`} className="button-edit" aria-label={`Edit ${row.name}, ${row.amount}`}>
													<BsPencil size={20} aria-hidden="true" />
												</Link>
												<ButtonDelete uuid={row.uuid} title="Delete this spending suggestion?" record={row.record} deleteMutation={deleteSuggestion} onDelete={refetch} />
											</div>
										</div>
									</li>
								))
							}
						</ul>
					)
			}
		</section>
	)
}

ListOfRecurringSpending.propTypes = {
	suggestions: PropTypes.arrayOf(
		PropTypes.shape({
			uuid: PropTypes.string.isRequired,
			isActive: PropTypes.bool.isRequired,
			startDay: PropTypes.number.isRequired,
			endDay: PropTypes.number.isRequired,
			suggestedExpense: PropTypes.shape({
				category: PropTypes.string.isRequired,
				categoryName: PropTypes.string.isRequired,
				categoryEmojis: PropTypes.arrayOf(PropTypes.string).isRequired,
				subcategory: PropTypes.string,
				subcategoryName: PropTypes.string,
				subcategoryEmojis: PropTypes.arrayOf(PropTypes.string),
				quantity: PropTypes.number.isRequired
			}).isRequired
		})
	).isRequired,
	refetch: PropTypes.func.isRequired
}
