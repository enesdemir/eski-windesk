import React from 'react';

export const Error = () => {

    return (
        <div className="exception-body error">
            {/* <img src="/images/menu/ifm_bottom_logo.svg" alt="ifm" className="logo" /> */}

            <div className="exception-content">
                <div className="exception-title">ERROR</div>
                <div className="exception-detail">Something went wrong.</div>
                <a href="/">Go to Dashboard</a>
            </div>
        </div>
    );
}
