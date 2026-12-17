import React from 'react'
import {Route, Switch, Redirect} from 'react-router-dom'
import Home from './core/Home'
import Users from './user/Users'
import Signup from './user/Signup'
import Signin from './auth/Signin'
import EditProfile from './user/EditProfile'
import Profile from './user/Profile'
import PrivateRoute from './auth/PrivateRoute'
import Menu from './core/Menu'
import Footer from './core/Footer'
import GlobalStyles from './core/GlobalStyles'
import ErrorBoundary from './core/ErrorBoundary'
import Donations from './donation/Donations'
import NewDonation from './donation/NewDonation'
import Donation from './donation/Donation'
import Marketplace from './product/Marketplace'
import NewProduct from './product/NewProduct'
import EditProduct from './product/EditProduct'
import Product from './product/Product'
import Cart from './cart/Cart'
import StripeConnect from './user/StripeConnect'
import SellerOrders from './order/SellerOrders'
import Order from './order/Order'
import MyAuctions from './auction/MyAuctions'
import OpenAuctions from './auction/OpenAuctions'
import NewAuction from './auction/NewAuction'
import EditAuction from './auction/EditAuction'
import Auction from './auction/Auction'

const MainRouter = () => {
  return (<div>
      <GlobalStyles/>
      <ErrorBoundary><Menu/></ErrorBoundary>
      <ErrorBoundary>
      <Switch>
        <Route exact path="/" component={Home}/>
        <Route path="/users" component={Users}/>
        <Route path="/signup" component={Signup}/>
        <Route path="/signin" component={Signin}/>
        <PrivateRoute path="/user/edit/:userId" component={EditProfile}/>
        <Route path="/user/:userId" component={Profile}/>

        <Route path="/cart" component={Cart}/>
        <PrivateRoute path="/sell" component={NewProduct}/>
        <PrivateRoute path="/product/edit/:productId" component={EditProduct}/>
        <Route path="/product/:productId" component={Product}/>
        <Route path="/marketplace" component={Marketplace}/>
        <Route path="/shops/all" render={() => <Redirect to="/marketplace"/>}/>

        <Route path="/order/:orderId" component={Order}/>
        <PrivateRoute path="/seller/orders" component={SellerOrders}/>

        <Route path="/seller/stripe/connect" component={StripeConnect}/>
        <PrivateRoute path="/myauctions" component={MyAuctions}/>
        <PrivateRoute path="/auction/new" component={NewAuction}/>
        <PrivateRoute path="/auction/edit/:auctionId" component={EditAuction}/>
        <Route path="/auction/:auctionId" component={Auction}/>
        <Route path="/auctions/all" component={OpenAuctions}/>

        <Route exact path="/donations" component={Donations}/>
        <PrivateRoute path="/donations/new" component={NewDonation}/>
        <Route path="/donation/:donationId" component={Donation}/>
      </Switch>
      </ErrorBoundary>
      <Footer/>
    </div>)
}

export default MainRouter
