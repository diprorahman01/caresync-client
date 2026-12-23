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
          <div className="row">
            <span className="initial">{user.name[0]}</span>
            <div>
              <h3>{user.name}</h3>
              <small>{user.email}</small>
            </div>
          </div>
          <div className="line">
            <h2>Profile settings</h2>
            <small>
              Update your public profile using fictional details only.
            </small>
          </div>
          {["name", "phone", "bio", "avatar"].map((k) => (
            <label key={k}>
              {k === "avatar" ? "Avatar URL" : k}
              <input name={k} defaultValue={user[k]} />
            </label>
          ))}
          <label>
            Upload a public photo to ImgBB · Up to 2 MB
            <input type="file" accept="image/jpeg,image/png" name="file" />
          </label>
          <button>Save changes</button>
        </form>
      )}
    </Private>
  );
}
