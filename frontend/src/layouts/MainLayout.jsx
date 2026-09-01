import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import "./../css/layout.css";

function MainLayout({children}){

    return(

        <div className="layout">

            <Sidebar/>

            <div className="content">

                <Navbar/>

                <main>

                    {children}

                </main>

            </div>

        </div>

    );

}

export default MainLayout;