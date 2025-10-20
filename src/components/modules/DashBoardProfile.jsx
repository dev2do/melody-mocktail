import React from "react";
import UserProfile from "../DashBoardProfile/UserProfile";
import BusinessDetails from "../DashBoardProfile/BusinessDetails";


export default function DashBoardProfile() {
  return (
    <>
      <div className="w-[100%] h-full bg-white flex flex-col">
        <div className="w-[100%] bg-white">
          <div className="bg-white rounded-lg ">
            <UserProfile />
          </div>
          {/* <div>
            <BusinessDetails />
          </div> */}
        </div>
      </div>
    </>
  );
}
