import React from 'react'
import ProductForm from './../product/ProductForm'

// /auction/edit/:auctionId: edit an auction in the same form used to start it
export default function EditAuction({match}) {
  return <ProductForm auction auctionId={match.params.auctionId}/>
}
