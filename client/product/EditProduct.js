import React from 'react'
import ProductForm from './ProductForm'

// /product/edit/:productId: edit or delete one of your items
export default function EditProduct({match}) {
  return <ProductForm productId={match.params.productId}/>
}
