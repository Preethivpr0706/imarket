import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Package } from "lucide-react";
import { getCustomerByEmail, setCurrentCustomer, getCurrentCustomer } from "@/lib/inMemoryStore";

const CustomerLogin = () => {
  const navigate = useNavigate();
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOrPhone) {
      toast.error("Please enter your mobile number or email");
      return;
    }
    
    // If password step is shown, proceed with login
    if (showPassword) {
      if (password) {
        // Find customer by email or phone
        const customer = getCustomerByEmail(emailOrPhone) || getCurrentCustomer();
        if (customer) {
          setCurrentCustomer(customer.id);
          toast.success("Logged in successfully!");
          navigate("/customer/dashboard");
        } else {
          // For demo purposes, use default customer if not found
          setCurrentCustomer(1);
          toast.success("Logged in successfully!");
          navigate("/customer/dashboard");
        }
      } else {
        toast.error("Please enter your password");
      }
    } else {
      // Show password field (Amazon-style two-step login)
      setShowPassword(true);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Brand Logo at Top */}
      <div className="flex justify-center pt-8 pb-4">
        <Link to="/" className="flex items-center gap-2">
          <Package className="h-8 w-8 text-[#FF9900]" />
          <span className="text-3xl font-semibold text-black">iMarket</span>
          <span className="text-xs text-gray-500 mt-4">.in</span>
        </Link>
      </div>

      {/* Main Login Card */}
      <div className="flex justify-center items-start pt-4 pb-8 px-4">
        <div className="w-full max-w-[350px]">
          <div className="border border-gray-300 rounded-lg p-5 bg-white">
            <h1 className="text-3xl font-normal mb-4 text-gray-900">
              Sign in or create account
            </h1>

            <form onSubmit={handleContinue} className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="emailOrPhone" className="text-sm font-semibold text-gray-900">
                  Enter mobile number or email
                </Label>
                <Input
                  id="emailOrPhone"
                  type="text"
                  placeholder=""
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  className="h-9 border-gray-400 focus:border-[#FF9900] focus:ring-[#FF9900] rounded"
                  required
                />
              </div>

              {showPassword && (
                <div className="space-y-1">
                  <Label htmlFor="password" className="text-sm font-semibold text-gray-900">
                    Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder=""
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-9 border-gray-400 focus:border-[#FF9900] focus:ring-[#FF9900] rounded"
                    required
                  />
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-9 bg-[#FFD814] hover:bg-[#FCD200] text-black font-normal rounded-md shadow-sm"
              >
                Continue
              </Button>

              <p className="text-xs text-gray-600 leading-tight">
                By continuing, you agree to iMarket's{" "}
                <Link to="#" className="text-blue-600 hover:text-orange-600 hover:underline">
                  Conditions of Use
                </Link>{" "}
                and{" "}
                <Link to="#" className="text-blue-600 hover:text-orange-600 hover:underline">
                  Privacy Notice
                </Link>
                .
              </p>
            </form>
          </div>

          {/* New Customer Section */}
          {!showPassword && (
            <div className="mt-4 text-center">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">New to iMarket?</span>
                </div>
              </div>
              <Link
                to="/customer/register"
                className="mt-4 inline-block w-full max-w-[350px] border border-gray-300 rounded-md py-2 text-sm font-normal text-gray-900 bg-white hover:bg-gray-50 text-center"
              >
                Create your iMarket account
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 mt-8 pt-6 pb-8">
        <div className="flex flex-wrap justify-center gap-6 text-xs text-blue-600 mb-4">
          <Link to="#" className="hover:text-orange-600 hover:underline">
            Conditions of Use
          </Link>
          <Link to="#" className="hover:text-orange-600 hover:underline">
            Privacy Notice
          </Link>
          <Link to="#" className="hover:text-orange-600 hover:underline">
            Help
          </Link>
        </div>
        <p className="text-center text-xs text-gray-500">
          © 1996-2025, iMarket.com, Inc. or its affiliates
        </p>
      </div>
    </div>
  );
};

export default CustomerLogin;
