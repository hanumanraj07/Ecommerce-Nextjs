import React from 'react'

const UpdatePage = () => {
  return (
    <div>
        <form action="">
            <label htmlFor="name">Name: </label>
            <input type="text" name='name' id='name' />
            <br />

            <label htmlFor="price">Price: </label>
            <input type="number" name='price' id='price' />
            <br />

            <button type='submit'>Submit</button>
        </form>
    </div>
  )
}

export default UpdatePage