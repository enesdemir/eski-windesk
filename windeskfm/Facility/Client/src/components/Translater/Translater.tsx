import React, { useEffect, useRef, useState } from "react";
import env from "@env";
import { Button } from "primereact/button";
import { Menu } from "primereact/menu";
import { useTranslation } from "react-i18next";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";

const Translator: React.FC<{ text?: string; setText?: any; disabled?: boolean; children?: React.ReactNode }> = ({
  text,
  setText,
  disabled,
  children,
}) => {
 const translateFeatureFlag = useFeatureFlag('libre_translate')
 
 // Check if translate URL is configured
 if (!env.VITE_API_TRANSLATE_URL) {
    return null;
  }
 
 if(!translateFeatureFlag) {
    return <>{text}</>;
  }
  else{
    return <ContentTranslator text={text} setText={setText} disabled={disabled} children={children} />;
  }
}

const ContentTranslator: React.FC<{ text?: string; setText?: any; disabled?: boolean; children?: React.ReactNode }> = ({
  text,
  setText,
  disabled,
  children,
}) => {
  // Check if translate URL is configured
  if (!env.VITE_API_TRANSLATE_URL) {
    return null;
  }
  
  //+
  const { i18n } = useTranslation(["common"]);
  const currentLanguage = i18n.language;
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const selectedLanguage = useRef<any>(currentLanguage);
  const modifiedChildren = useRef<any>(null);
  const translateMenu = useRef<any>(null);
  const [translatedText, setTranslatedText] = useState<string>("");
  // //for auto translation when mounted
  // useEffect(() => {
  //   selectedLanguage.current = currentLanguage;
  //   detectAndTranslate(text);
  // }, []);

  //set current language as target only for auto translation
  useEffect(() => {
    selectedLanguage.current = currentLanguage;
    if (text) {
      detectAndTranslate(text);
    }
  }, [currentLanguage]);

  const detectAndTranslate = async (string: string) => {
    try {
      if (!string) {
        return;
      }
      setIsLoading(true);
      const res = await fetch(`${env.VITE_API_TRANSLATE_URL.replace('/translate', '/detect')}`, {
        method: "POST",
        body: JSON.stringify({ q: string }),
        headers: { "Content-Type": "application/json" },
      });
      const response = await res.json();
      const detectedLanguage = response[0].language;
      console.log({ currentLanguage })
      console.log({ text })
      console.log({ detectedLanguage })
      if (detectedLanguage !== currentLanguage) {
        handleTranslate(string);
      }
    } catch (error) {
      console.error("Error while detecting language:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const languages = [
    { value: "en", label: "English" },
    { value: "ar", label: "Arabic" },
    { value: "tr", label: "Turkish" },
  ];
  const items = languages.map((lang) => {
    return {
      label: lang.label,
      command: () => {
        console.log("language selected");
        // handleLanguageChange(lang.value);
        selectedLanguage.current = lang.value;
        if (text) {
          handleTranslate(text);
        }
      },
    };
  });

  const handleTranslate = async (string: string) => {
    try {
      if (!string) {
        return string;
      }
      const res = await fetch(env.VITE_API_TRANSLATE_URL, {
        method: "POST",
        body: JSON.stringify({
          q: string,
          source: "auto",
          target: selectedLanguage.current,
          format: "text",
          api_key: ""
        }),
        headers: { "Content-Type": "application/json" }
      });
      const response = await res.json();
      // console.log(await res.json());
      //   const response = await axios.post(
      //     env.VITE_API_TRANSLATE_URL,
      //     //   const response = await axios.post("http://localhost:8080/http://localhost:5000/translate", {
      //     {
      //       q: string,
      //       source: "auto", // Change according to the source language
      //       target: selectedLanguage.current,
      //       format: "text",
      //       // alternatives: 1,
      //     },
      //   );
      setText && setText(response.translatedText);
      setTranslatedText(response.translatedText);
      return response;
    } catch (error) {
      console.error("Error while translating:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const manipulateChildren: any = async (child: React.ReactNode) => {
    if (typeof child === "string") {
      const translation: any = await handleTranslate(child);
      return translation?.translatedText ?? translation?.data?.translatedText ?? child;
    }

    if (React.isValidElement(child)) {
      const element = child as React.ReactElement<any>;
      const valueToTranslate = element.props?.value;
      const translation: any = valueToTranslate ? await handleTranslate(valueToTranslate) : null;
      // If the child has props and children, process them recursively
      return React.cloneElement(
        element,
        {
          ...element.props,
          ...(element.props.value && {
            value: (translation?.translatedText ?? translation?.data?.translatedText) ?? valueToTranslate,
          }), // Handle value prop for elements like input or textarea
        },
        React.Children.map(element.props.children, manipulateChildren),
      );
    }

    // If it's neither a string nor a React element, return it as is
    return child;
  };

  // const handleLanguageChange = async (targetLanguage: React.SetStateAction<string>) => {
  //   selectedLanguage.current = targetLanguage;
  //   setShowDropdown(false); // Close dropdown after selection
  //   setIsLoading(true);

  //   modifiedChildren.current = await Promise.all(React.Children.map(children, manipulateChildren));
  //   console.log(modifiedChildren);
  // };

  return (
    <div style={{ display: "flex", alignItems: "center", position: "relative" }}>
      {isLoading
        && "Translating..."}
      {!isLoading && setText && !!modifiedChildren?.current
        ? modifiedChildren?.current.map((child: any, key: string) => {
          return child;
        })
        : children}
      {typeof setText === 'undefined' ? !!translatedText ? translatedText : text : null}

      <div>
        <Button
          icon="pi pi-globe"
          rounded
          text
          raised
          aria-label="Translate"
          onClick={(event) => translateMenu.current.toggle(event)}
          aria-controls="popup_menu_left"
          aria-haspopup
          size="small"
          style={{
            width: "25px",
            height: "25px",
          }}
        />
      </div>
      <Menu model={items} popup ref={translateMenu} id="popup_menu_left" />
    </div>
  );
}
export default Translator;
