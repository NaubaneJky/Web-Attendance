import { useEffect } from "react";

import "../css/splash-screen.css";

import logo from "../assets/images/logo.svg";


function SplashScreen({
    loading,
    error,
    onFinish
}) {


    useEffect(() => {

        if (loading) {
            return;
        }


        const timer = setTimeout(() => {

            onFinish();

        }, 500);


        return () => {

            clearTimeout(timer);

        };

    }, [loading, onFinish]);


    return (

        <div className="splash-screen">

            <div className="splash-content">


                <div className="splash-logo">

                    <img
                        src={logo}
                        alt="Logo"
                    />

                </div>


                <h1>
                    WEB ABSENSI SEKOLAH
                </h1>


                <p>
                    Sistem Absensi Berbasis Laravel & React
                </p>


                <div className="splash-loading">

                    {error ? (

                        <span>
                            Gagal memuat data
                        </span>

                    ) : loading ? (

                        <>

                            <div className="loading-spinner"></div>

                            <span>
                                Memuat data...
                            </span>

                        </>

                    ) : (

                        <span>
                            Siap...
                        </span>

                    )}

                </div>


            </div>

        </div>

    );

}


export default SplashScreen;