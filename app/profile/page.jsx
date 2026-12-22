"use client";
import { Private, useApp, fail } from "../../components/Session";
import { api } from "../../lib/api";
import { toast } from "sonner";
export default function Profile() {
  const { user, setUser } = useApp();
  async function save(e) {
    e.preventDefault();
    const b = Object.fromEntries(new FormData(e.currentTarget)),
      file = b.file;
    delete b.file;
    try {
      if (file.size) {
        if (file.size > 2000000)
          throw Error("Choose an image smaller than 2 MB");
        b.image = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result.split(",")[1]);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      }
      setUser(await api("/me", b, "PATCH"));
      toast.success("Profile updated");
    } catch (e) {
      fail(e);
    }
  }
  return (
    <Private>
      {user && (
        <form className="narrow panel stack" onSubmit={save}>
          <h2>My profile</h2>
          {["name", "phone", "bio", "avatar"].map((k) => (
            <label key={k}>
              {k === "avatar" ? "Avatar URL" : k}
              <input name={k} defaultValue={user[k]} />
            </label>
          ))}
          <label>
            Upload a public avatar via ImgBB
            <input type="file" accept="image/jpeg,image/png" name="file" />
          </label>
          <button>Save profile</button>
        </form>
      )}
    </Private>
  );
}
