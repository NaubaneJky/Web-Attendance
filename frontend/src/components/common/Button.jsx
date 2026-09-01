import "./Button.css";

function Button({

    children,

    loading,

    ...props

}) {

    return (

        <button

            className="btn-primary"

            disabled={loading}

            {...props}

        >

            {

                loading

                    ?

                    "Sedang Masuk..."

                    :

                    children

            }

        </button>

    );

}

export default Button;