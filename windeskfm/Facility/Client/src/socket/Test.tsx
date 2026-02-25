import React from "react"
import { useSocketListener } from "./useSocketListener"



export default function Test() {
    useSocketListener("deneme1",(test:any)=>console.log(test))
    return (
        <div>
            Test
        </div>
    )
}