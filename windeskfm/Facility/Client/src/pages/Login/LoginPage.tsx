import { yupResolver } from "@hookform/resolvers/yup";
import { t } from "i18next";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import * as yup from "yup";

import { useLoginMutation } from "../../graphql/mutations/user/login.mutation.hooks";
import useToast from "../../hooks/useToast";
import backgroundImage from "./Assets/Aerial01_R11.jpg";

// Update the path based on your file structure

const LoginPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const showError = () => {
    toast?.current?.show({ severity: "error", summary: "Error", detail: "E-mail or Password is wrong", life: 3000 });
  };

  const schema = yup.object({
    email: yup.string().required(t("This field is required")),
    password: yup.string().required(t("This field is required")),
  });
  const [data, setData] = useState({
    email: "", // Initialize email to an empty string
    password: "", // Initialize password to an empty string
  });

  const resetComponent = () => {
    reset({
      email: "",
      password: "",
    });
    setData({
      email: "", // Reset email to an empty string
      password: "", // Reset password to an empty string
    });
  };
  const [loginMutation, { loading, error }] = useLoginMutation({
    variables: {
      loginInput: {
        username: "",
        password: "",
      }, // value for 'loginInput'
    },
  });
  const onSubmit = async (data: Record<string, any>) => {
    let newNode: any = {};
    newNode = {
      loginInput: {
        username: data.email,
        password: data.password,
      },
    };

    try {
      await loginMutation({
        variables: newNode,
      });
      navigate("/");
      await resetComponent();
    } catch (error) {
      showError();
      console.error(error);
    }
  };

  const {
    register,
    handleSubmit,
    // watch,
    reset,
    // formState,
    // setValue,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });
  return (
    <>
      <div
        className="login-page"
        style={{
          backgroundImage: `url(${backgroundImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          minHeight: "100vh",
          position: "relative",
        }}
      ></div>
      <div
        className="card-container "
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          backgroundColor: "rgba(255, 255, 255, 0.90)",
          padding: "20px",
          borderRadius: "8px",
          width: "70%",
          height: "45%",
          maxWidth: "400px",
          boxShadow: "0 4px 8px rgba(0, 0, 0, 0.3)",
        }}
      >
        <div className="login-page" style={{ marginLeft: "33%", marginRight: "33%" }}>
          <div style={{ height: "2rem" }} />

          <h2 className="login-heading ml-4 mb-6 -mt-4" style={{ left: "2rem" }}>
            Login
          </h2>
          <div className="flex  justify-content-center">
            <form onSubmit={handleSubmit(onSubmit)}>
              {/* ----------------------------------------------------------------Email */}
              <div className="p-field">
                <label className="flex w-3 pb-2" htmlFor="email">
                  Email
                </label>
                <InputText id="email" {...register("email")} />
                <p style={{ color: "red" }}>{errors.email?.message}</p>
              </div>
              <div style={{ height: "2rem" }} />
              {/* ----------------------------------------------------------------Password */}
              <div className="p-field">
                <label className="flex w-3 pb-2" htmlFor="password">
                  Password
                </label>
                <Controller
                  name="password"
                  control={control}
                  render={({ field }) => <Password toggleMask {...field} type="password" feedback={false} />}
                />{" "}
                {/* <InputText id="password" type="password" {...register("password")} /> */}
                <p style={{ color: "red" }}>{errors.password?.message}</p>{" "}
              </div>
              <div style={{ height: "2rem" }} />

              {/* ----------------------------------------------------------------Submit */}

              <Button type="submit" label="Submit" />
              {/* ----------------------------------------------------------------Forgot Password */}

              <div style={{ height: "1rem" }} />
              {/* <p className="forgot-password-link text-sm" style={{ color: "grey" }}>
                <a href="http://138.201.186.190:30053/auth/realms/IFM/login-actions/reset-credentials?client_id=front&tab_id=fWwD2H3GNB4">
                  Forgot Password?
                </a>
              </p> */}
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default LoginPage;