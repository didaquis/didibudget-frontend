import { StrictMode, lazy, useContext } from 'react'

import { Routes, Route } from 'react-router'
import Localization from 'react-widgets/Localization'

import { Registration } from './pages/Registration'
import { Logout } from './pages/Logout'
import { Page404 } from './pages/Page404'

import { NavBar } from './components/NavBar'
import { Footer } from './components/Footer'
import { LazyRoute } from './components/LazyRoute'
import { RequireAuth } from './components/RequireAuth'
import { RequireUnauthenticated } from './components/RequireUnauthenticated'
import { RequireAdminRole } from './components/RequireAdminRole'
import { dateLocalizer } from './utils/dateLocalizer'
import { AuthContext } from './AuthContext'

const Home = lazy(() => import('./pages/Home'))
const UserAdministration = lazy(() => import('./pages/Users/UserAdministration'))
const InsertMonthlyBalance = lazy(() => import('./pages/MonthlyBalance/InsertMonthlyBalance'))
const ViewMonthlyBalance = lazy(() => import('./pages/MonthlyBalance/ViewMonthlyBalance'))
const MonthlyBalanceAdministration = lazy(() => import('./pages/MonthlyBalance/MonthlyBalanceAdministration'))
const SavingsAndInvestments = lazy(() => import('./pages/SavingsAndInvestments/SavingsAndInvestments'))
const AddExpense = lazy(() => import('./pages/Expenses/AddExpense'))
const ViewExpenses = lazy(() => import('./pages/Expenses/ViewExpenses'))
const ExpenseAdministration = lazy(() => import('./pages/Expenses/ExpenseAdministration'))
const ExpenseAnalysis = lazy(() => import('./pages/Expenses/ExpenseAnalysis'))
const YearlyExpenseOverview = lazy(() => import('./pages/Expenses/YearlyExpenseOverview'))
const MonthlyExpenseOverview = lazy(() => import('./pages/Expenses/MonthlyExpenseOverview'))
const SearchExpenses = lazy(() => import('./pages/Expenses/SearchExpenses'))
const RecurringSpendingList = lazy(() => import('./pages/RecurringSpending/RecurringSpendingList'))
const AddRecurringSpending = lazy(() => import('./pages/RecurringSpending/AddRecurringSpending'))
const EditRecurringSpending = lazy(() => import('./pages/RecurringSpending/EditRecurringSpending'))


export const App = () => {
	const { isAuth } = useContext(AuthContext)

	return (
		<Localization date={dateLocalizer}>
		<StrictMode>
			<div className="container-fluid bg-dark">
				<div className="container d-flex flex-column min-vh-100">
					<NavBar />
						<main className={isAuth ? 'flex-grow-1 pb-5' : 'flex-grow-1 pt-4 pb-5'}>
							<Routes>
								<Route path='/' element={
									<LazyRoute>
										<Home />
									</LazyRoute>
								} />
								<Route path='*' element={<Page404 />} />

								{
									// Restricted routes for non-authenticated users
								}
								<Route path='/register' element={
									<RequireUnauthenticated>
										<Registration />
									</RequireUnauthenticated>
								} />

								{
									// Restricted routes for authenticated users
								}
								<Route path='/monthly-balance/add' element={
									<RequireAuth>
										<LazyRoute>
											<InsertMonthlyBalance />
										</LazyRoute>
									</RequireAuth>
								} />
								<Route path='/monthly-balance/overview' element={
									<RequireAuth>
										<LazyRoute>
											<ViewMonthlyBalance />
										</LazyRoute>
									</RequireAuth>
								} />
								<Route path='/monthly-balance/list' element={
									<RequireAuth>
										<LazyRoute>
											<MonthlyBalanceAdministration />
										</LazyRoute>
									</RequireAuth>
								} />
								<Route path='/spending/put-aside' element={
									<RequireAuth>
										<LazyRoute>
											<SavingsAndInvestments />
										</LazyRoute>
									</RequireAuth>
								} />
								<Route path='/spending/add' element={
									<RequireAuth>
										<LazyRoute>
											<AddExpense />
										</LazyRoute>
									</RequireAuth>
								} />
								<Route path='/spending/overview' element={
									<RequireAuth>
										<LazyRoute>
											<ViewExpenses />
										</LazyRoute>
									</RequireAuth>
								} />
								<Route path='/spending/list' element={
									<RequireAuth>
										<LazyRoute>
											<ExpenseAdministration />
										</LazyRoute>
									</RequireAuth>
								} />
								<Route path='/spending/month-by-month' element={
									<RequireAuth>
										<LazyRoute>
											<ExpenseAnalysis />
										</LazyRoute>
									</RequireAuth>
								} />
								<Route path='/spending/this-month' element={
									<RequireAuth>
										<LazyRoute>
											<MonthlyExpenseOverview />
										</LazyRoute>
									</RequireAuth>
								} />
								<Route path='/spending/last-12-months' element={
									<RequireAuth>
										<LazyRoute>
											<YearlyExpenseOverview />
										</LazyRoute>
									</RequireAuth>
								} />
								<Route path='/spending/search' element={
									<RequireAuth>
										<LazyRoute>
											<SearchExpenses />
										</LazyRoute>
									</RequireAuth>
								} />
								<Route path='/spending-suggestion/list' element={
									<RequireAuth>
										<LazyRoute>
											<RecurringSpendingList />
										</LazyRoute>
									</RequireAuth>
								} />
								<Route path='/spending-suggestion/add' element={
									<RequireAuth>
										<LazyRoute>
											<AddRecurringSpending />
										</LazyRoute>
									</RequireAuth>
								} />
								<Route path='/spending-suggestion/edit/:uuid' element={
									<RequireAuth>
										<LazyRoute>
											<EditRecurringSpending />
										</LazyRoute>
									</RequireAuth>
								} />
								<Route path='/logout' element={
									<RequireAuth>
										<Logout />
									</RequireAuth>
								} />

								{
									// Restricted routes for authenticated administrator users
								}
								<Route path='/users' element={
									<RequireAuth>
										<RequireAdminRole>
											<LazyRoute>
												<UserAdministration />
											</LazyRoute>
										</RequireAdminRole>
									</RequireAuth>
								} />
							</Routes>
						</main>
					<Footer />
				</div>
			</div>
		</StrictMode>
		</Localization>
	)
}
